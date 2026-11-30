import { reactive, ref } from 'vue'

import {
  fetchSummaryApi,
  fetchOutpatientTrendApi,
  fetchDepartmentTopApi,
  fetchBedOccupancyApi,
  fetchTodaySurgeriesApi,
  fetchCriticalAlertsApi,
  fetchMessagesApi,
} from '@/api/modules/dashboard'
import { normalizeError } from '@/utils/error'

/**
 * 单个卡片的数据资源：独立 loading/empty/error/success 状态，
 * 序号机制忽略过期请求，避免旧结果覆盖新结果。
 */
function createResource(fetcher) {
  const state = reactive({
    status: 'loading',
    data: null,
    updatedAt: '',
    errorMessage: '',
  })
  let seq = 0

  async function load(...args) {
    const current = (seq += 1)
    state.status = 'loading'
    state.errorMessage = ''
    try {
      const data = await fetcher(...args)
      if (current !== seq) return
      const empty =
        !data ||
        (Array.isArray(data.items) && data.items.length === 0) ||
        (Array.isArray(data.points) && data.points.length === 0)
      state.data = data
      state.updatedAt = data?.updatedAt || ''
      state.status = empty ? 'empty' : 'success'
    } catch (error) {
      if (current !== seq) return
      state.status = 'error'
      state.errorMessage = normalizeError(error).message
    }
  }

  return { state, load }
}

/**
 * 工作台数据聚合：各卡片独立加载、互不阻塞，可并行请求；
 * 院区/科室上下文变化时调用 reloadAll 重新加载受影响数据。
 */
export function useDashboard(getScope) {
  const summary = createResource(() => fetchSummaryApi(getScope()))
  const departmentTop = createResource(() => fetchDepartmentTopApi(getScope()))
  const bedOccupancy = createResource(() => fetchBedOccupancyApi(getScope()))
  const surgeries = createResource(() => fetchTodaySurgeriesApi(getScope()))
  const alerts = createResource(() => fetchCriticalAlertsApi(getScope()))
  const messages = createResource(() => fetchMessagesApi(getScope()))

  const trendRange = ref('7d')
  const trend = createResource(() => fetchOutpatientTrendApi(trendRange.value, getScope()))

  function loadAll() {
    summary.load()
    trend.load()
    departmentTop.load()
    bedOccupancy.load()
    surgeries.load()
    alerts.load()
    messages.load()
  }

  return {
    summary,
    trend,
    trendRange,
    departmentTop,
    bedOccupancy,
    surgeries,
    alerts,
    messages,
    loadAll,
  }
}
