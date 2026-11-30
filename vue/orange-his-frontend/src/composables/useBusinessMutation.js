import { onBeforeUnmount, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { createRecordApi, updateRecordApi, actOnRecordApi } from '@/api/modules/business'
import { useOrganizationStore } from '@/stores/organization'
import { normalizeError } from '@/utils/error'

export function useBusinessMutation(props, afterSave) {
  const organization = useOrganizationStore()
  const saving = ref(false), saveError = ref('')
  let disposed = false, mutationVersion = 0
  async function submit(mode, row, action, values) {
    if (saving.value) return false
    const current = ++mutationVersion
    saving.value = true; saveError.value = ''
    try {
      if (mode === 'create') await createRecordApi(props.resource, { ...values, ...organization.scope })
      else if (mode === 'edit') await updateRecordApi(props.resource, row.id, { ...values, version: row.version })
      else await actOnRecordApi(props.resource, row.id, action.id, { ...values, version: row.version })
      if (disposed || current !== mutationVersion) return false
      ElMessage.success('操作成功，演示数据已保存')
      await afterSave()
      return true
    } catch (error) { if (!disposed && current === mutationVersion) saveError.value = normalizeError(error).message; return false }
    finally { if (current === mutationVersion) saving.value = false }
  }
  function cancel() { mutationVersion++; saving.value = false; saveError.value = '' }
  onBeforeUnmount(() => { disposed = true; cancel() })
  return { saving, saveError, submit, cancel }
}
