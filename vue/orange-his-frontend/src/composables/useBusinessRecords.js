import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { fetchRecordsApi } from '@/api/modules/business'
import { useOrganizationStore } from '@/stores/organization'
import { normalizeError } from '@/utils/error'

export function useBusinessRecords(resource, patientId, fixedStatus = () => '') {
  const organization = useOrganizationStore()
  const rows = ref([]), counts = ref({}), scopeTotal = ref(0), total = ref(0), page = ref(1), pageSize = ref(10)
  const keyword = ref(''), status = ref(''), loading = ref(false), loaded = ref(false), errorMessage = ref(''), updatedAt = ref('')
  let requestId = 0, disposed = false
  const updatedTime = computed(() => updatedAt.value ? new Date(updatedAt.value).toLocaleTimeString('zh-CN', { hour12: false }) : '--')
  async function load() {
    const seq = ++requestId
    loading.value = true; errorMessage.value = ''
    try {
      const data = await fetchRecordsApi(resource(), { ...organization.scope, keyword: keyword.value.trim(), status: fixedStatus() || status.value, page: page.value, pageSize: pageSize.value, patientId: patientId() })
      if (disposed || seq !== requestId) return
      rows.value = data.items; counts.value = data.counts; total.value = data.total; scopeTotal.value = data.scopeTotal; updatedAt.value = data.updatedAt; loaded.value = true
      if (!data.items.length && page.value > 1 && data.total) { page.value = Math.ceil(data.total / pageSize.value); await load() }
    } catch (error) { if (!disposed && seq === requestId) errorMessage.value = normalizeError(error).message }
    finally { if (!disposed && seq === requestId) loading.value = false }
  }
  function search() { page.value = 1; load() }
  function reset() { keyword.value = ''; status.value = ''; search() }
  watch(() => [resource(), patientId(), organization.currentOrgId, organization.currentDeptId], search, { immediate: true })
  onBeforeUnmount(() => { disposed = true; requestId++ })
  return { rows, counts, scopeTotal, total, page, pageSize, keyword, status, loading, loaded, errorMessage, updatedTime, load, search, reset }
}
