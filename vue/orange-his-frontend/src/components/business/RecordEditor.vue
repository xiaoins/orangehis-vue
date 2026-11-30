<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { searchPatientsApi } from '@/api/modules/patient'
import { useOrganizationStore } from '@/stores/organization'
import { ALL_PERMISSION_CODES, PERMISSION_LABELS } from '@/constants/permissions'

const props = defineProps({
  modelValue: Boolean,
  title: { type: String, default: '编辑记录' },
  fields: { type: Array, default: () => [] },
  value: { type: Object, default: () => ({}) },
  saving: Boolean,
  errorMessage: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue', 'submit'])
const organization = useOrganizationStore()
const form = ref()
const draft = ref({})
const validating = ref(false)
const busy = computed(() => props.saving || validating.value)
const patients = ref([])
const selectedPatient = ref(null)
const patientLoading = ref(false)
const patientError = ref('')
const patientOptions = computed(() => {
  const selected = selectedPatient.value
  return selected && draft.value.patientId === selected.id
    ? [selected, ...patients.value.filter((item) => item.id !== selected.id)]
    : patients.value
})
let timer
let requestVersion = 0
let editorVersion = 0

function cancelSearch() {
  clearTimeout(timer)
  requestVersion += 1
  patientLoading.value = false
}
function initialize() {
  editorVersion += 1
  cancelSearch()
  patientError.value = ''
  patients.value = []
  draft.value = Object.fromEntries(props.fields.map((field) => {
    const fallback = field.type === 'permissions' ? [] : field.type === 'number' ? undefined : ''
    const value = props.value[field.key] ?? field.default ?? fallback
    return [field.key, Array.isArray(value) ? [...value] : value]
  }))
  const id = draft.value.patientId
  selectedPatient.value = id !== '' && id != null
    ? { id, name: props.value.patientName || '已选患者（姓名未提供）' }
    : null
  nextTick(() => form.value?.clearValidate())
}
watch(() => [props.modelValue, props.value], () => {
  if (props.modelValue) initialize()
  else { editorVersion += 1; cancelSearch() }
}, { immediate: true })
onBeforeUnmount(() => { editorVersion += 1; cancelSearch() })

function searchPatients(keyword) {
  cancelSearch()
  patientError.value = ''
  patients.value = []
  const query = keyword.trim()
  if (query.length < 2 || !props.modelValue) return
  const version = requestVersion
  patientLoading.value = true
  timer = setTimeout(async () => {
    try {
      const result = await searchPatientsApi(query, undefined, organization.scope)
      if (version === requestVersion) patients.value = result.items || []
    } catch {
      if (version === requestVersion) patientError.value = '患者搜索失败，请重新输入关键词重试。'
    } finally {
      if (version === requestVersion) patientLoading.value = false
    }
  }, 300)
}
function selectPatient(id) {
  selectedPatient.value = patientOptions.value.find((item) => item.id === id) || null
}
function validateField(field, value) {
  const empty = value == null || (typeof value === 'string' && !value.trim())
    || (Array.isArray(value) && value.length === 0)
  if (empty) return field.required ? `请填写${field.label}` : ''
  if (field.type === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return '请输入有效数字'
    if (field.min != null && value < field.min) return `不能小于 ${field.min}`
    if (field.max != null && value > field.max) return `不能大于 ${field.max}`
    if (Number.isInteger(field.precision) && field.precision >= 0
      && Number(value.toFixed(Math.min(field.precision, 100))) !== value) {
      return `最多保留 ${field.precision} 位小数`
    }
  } else if (field.type === 'select' && !(field.options || []).includes(value)) {
    return '请从列表中选择有效选项'
  } else if (field.type === 'permissions') {
    if (!Array.isArray(value) || value.some((code) => !ALL_PERMISSION_CODES.includes(code))) {
      return '请选择有效的权限配置'
    }
  } else if (field.type === 'patient' && !patientOptions.value.some((item) => item.id === value)) {
    return '请搜索并选择患者'
  } else if (field.type === 'date') {
    const date = new Date(`${value}T00:00:00Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())
      || date.toISOString().slice(0, 10) !== value) return '请选择有效日期'
  } else if (!field.type || ['text', 'textarea'].includes(field.type)) {
    const limit = field.type === 'textarea' ? 1000 : 100
    if (typeof value !== 'string' || value.length > limit) return `请输入不超过 ${limit} 字的文本`
  }
  return ''
}
const rules = computed(() => Object.fromEntries(props.fields.map((field) => [field.key, [{
  required: Boolean(field.required),
  trigger: ['blur', 'change'],
  validator: (_rule, value, callback) => {
    const error = validateField(field, value)
    callback(error ? new Error(error) : undefined)
  },
}]])))
function updateVisible(visible) {
  if (!busy.value) emit('update:modelValue', visible)
}
async function submit() {
  if (busy.value || !form.value) return
  const version = editorVersion
  validating.value = true
  try {
    const valid = await form.value.validate().catch(() => false)
    if (!valid || props.saving || !props.modelValue || version !== editorVersion) return
    const values = Object.fromEntries(props.fields.map(({ key }) => {
      const value = draft.value[key]
      return [key, Array.isArray(value) ? [...value] : value]
    }))
    emit('submit', values)
    await nextTick()
  } finally {
    validating.value = false
  }
}
</script>

<template>
  <el-dialog
    :model-value="modelValue" :title="title" width="min(680px, calc(100vw - 32px))"
    destroy-on-close :close-on-click-modal="!busy" :close-on-press-escape="!busy"
    :show-close="!busy" @update:model-value="updateVisible"
  >
    <div class="record-editor">
      <el-alert
v-if="errorMessage" :title="errorMessage" type="error" show-icon
        :closable="false" role="alert" class="editor-alert" />
      <el-form
ref="form" :model="draft" :rules="rules" label-position="top"
        :disabled="busy" :validate-on-rule-change="false" scroll-to-error @submit.prevent="submit">
        <div class="field-grid">
          <el-form-item
v-for="field in fields" :key="field.key" :label="field.label" :prop="field.key"
            :class="{ 'full-width': ['textarea', 'permissions'].includes(field.type) }">
            <el-input
v-if="field.type === 'textarea'" v-model="draft[field.key]" type="textarea"
              :rows="4" :maxlength="1000" show-word-limit />
            <el-select
v-else-if="field.type === 'select'" v-model="draft[field.key]" clearable
              :allow-create="false" :aria-label="field.label" placeholder="请选择">
              <el-option v-for="option in field.options || []" :key="option" :label="field.optionLabels?.[option] || option" :value="option" />
            </el-select>
            <el-input-number
v-else-if="field.type === 'number'" v-model="draft[field.key]"
              :min="field.min" :max="field.max" :precision="field.precision"
              controls-position="right" :aria-label="field.label" />
            <el-date-picker
v-else-if="field.type === 'date'" v-model="draft[field.key]"
              type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :aria-label="field.label" />
            <template v-else-if="field.type === 'patient'">
              <el-select
v-model="draft[field.key]" remote filterable clearable :allow-create="false"
                :remote-method="searchPatients" :loading="patientLoading" :debounce="0"
                :aria-label="field.label" placeholder="输入至少 2 个字符搜索患者"
                no-data-text="暂无匹配患者，请输入至少 2 个字符" @change="selectPatient">
                <el-option
v-for="patient in patientOptions" :key="patient.id" :value="patient.id"
                  :label="patient.name" >
                  <span>{{ patient.name }}</span><span class="patient-id">{{ patient.id }}</span>
                </el-option>
              </el-select>
              <p class="field-help">通过授权接口搜索患者，不加载全量患者数据。</p>
              <p v-if="patientError" role="alert" class="field-error">{{ patientError }}</p>
            </template>
            <template v-else-if="field.type === 'permissions'">
              <el-alert
title="此处仅为演示配置，不授予真实权限。实际权限由后端校验。"
                type="warning" :closable="false" show-icon class="editor-alert" />
              <el-checkbox-group v-model="draft[field.key]" class="permission-grid" :aria-label="field.label">
                <el-checkbox v-for="code in ALL_PERMISSION_CODES" :key="code" :value="code">
                  {{ PERMISSION_LABELS[code] || code }}
                </el-checkbox>
              </el-checkbox-group>
            </template>
            <el-input v-else v-model="draft[field.key]" :maxlength="100" show-word-limit />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <template #footer>
      <el-button :disabled="busy" @click="updateVisible(false)">取消</el-button>
      <el-button type="primary" :loading="busy" :disabled="busy" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.record-editor { container-type: inline-size; }
.editor-alert { margin-bottom: 18px; }
.field-grid { display: grid; grid-template-columns: 1fr; gap: 0 20px; }
.field-grid :deep(.el-form-item) { min-width: 0; }
.field-grid :deep(.el-select), .field-grid :deep(.el-input-number),
.field-grid :deep(.el-date-editor) { width: 100%; min-width: 0; }
.field-grid :deep(.el-form-item__error) { position: static; }
.field-grid :deep(.el-alert__title) { overflow-wrap: anywhere; }
.full-width { grid-column: 1 / -1; }
.permission-grid { display: grid; grid-template-columns: 1fr; width: 100%; gap: 4px 12px; }
.permission-grid :deep(.el-checkbox) { margin-right: 0; height: auto; min-height: 32px; }
.permission-grid :deep(.el-checkbox__label) { white-space: normal; overflow-wrap: anywhere; }
.field-help, .field-error { margin: 6px 0 0; font-size: 12px; line-height: 1.6; }
.field-help, .patient-id { color: var(--text-secondary); }
.patient-id { margin-left: 12px; font-size: 12px; }
.field-error { color: var(--danger-color); }
@container (min-width: 480px) {
  .field-grid, .permission-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
