import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { fetchRecordsApi, fetchRecordApi } from '@/api/modules/business'
import { useOrganizationStore } from '@/stores/organization'
import { normalizeError } from '@/utils/error'
import { useBusinessMutation } from './useBusinessMutation'

export function useBusinessEditor(props, schema, afterSave) {
  const organization = useOrganizationStore()
  const editorOpen = ref(false), mode = ref('create'), editorValue = ref({}), activeAction = ref(null)
  const detailOpen = ref(false), detail = ref({}), references = ref({})
  const { saving, saveError, submit, cancel } = useBusinessMutation(props, afterSave)
  let disposed = false, referenceVersion = 0
  const editorTitle = computed(() => mode.value === 'action' ? activeAction.value.label : mode.value === 'edit' ? `编辑${schema.value.title}` : schema.value.createLabel)
  const editorFields = computed(() => (mode.value === 'action' ? activeAction.value?.fields || [] : schema.value.fields.filter((field) => !field.readonly)).map((field) => references.value[field.key] ? { ...field, ...references.value[field.key] } : field))
  async function loadReferences() {
    const current = ++referenceVersion
    const map = { drugId: 'drugs', supplyId: 'supplies', pathwayId: 'pathways' }
    const statuses = { drugId: '在用', pathwayId: '已启用' }
    for (const field of schema.value.fields) if (map[field.key]) {
      references.value[field.key] = { options: [], optionLabels: {} }
      try {
        const data = await fetchRecordsApi(map[field.key], { pageSize: 100, ...organization.scope, status: statuses[field.key] })
        if (!disposed && current === referenceVersion) references.value[field.key] = { options: data.items.map((r) => r.id), optionLabels: Object.fromEntries(data.items.map((r) => [r.id, `${r.name} · ${r.specification || r.department || r.id}`])) }
      } catch (error) { if (!disposed && current === referenceVersion) saveError.value = normalizeError(error).message }
    }
  }
  function openCreate() {
    mode.value = 'create'; activeAction.value = null; saveError.value = ''
    editorValue.value = props.patientId ? { patientId: props.patientId, patientName: props.patientName } : {}
    editorOpen.value = true; loadReferences()
  }
  function openEdit(row) { mode.value = 'edit'; editorValue.value = { ...row }; saveError.value = ''; editorOpen.value = true; loadReferences() }
  async function openDetail(row) {
    try { const value = await fetchRecordApi(props.resource, row.id); if (!disposed) { detail.value = value; detailOpen.value = true } }
    catch (error) { ElMessage.error(normalizeError(error).message) }
  }
  async function openAction(row, action) {
    if (saving.value) return
    if (action.confirm) { try { await ElMessageBox.confirm(action.confirm, action.label, { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }) } catch { return } }
    if (disposed) return
    mode.value = 'action'; activeAction.value = action; editorValue.value = { ...row }; saveError.value = ''
    if (action.fields?.length) editorOpen.value = true
    else await save({})
  }
  async function save(values) {
    if (await submit(mode.value, editorValue.value, activeAction.value, values)) editorOpen.value = false
    else if (!editorOpen.value && saveError.value) ElMessage.error(saveError.value)
  }
  watch(() => [organization.currentOrgId, organization.currentDeptId, props.patientId], () => {
    referenceVersion++; cancel()
    editorOpen.value = false; detailOpen.value = false; activeAction.value = null; references.value = {}
  })
  onBeforeUnmount(() => { disposed = true })
  return { editorOpen, editorValue, editorTitle, editorFields, saving, saveError, detailOpen, detail, openCreate, openEdit, openDetail, openAction, save }
}
