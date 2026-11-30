import { get } from '../request'

function scopeParams(scope = {}) {
  return {
    organizationId: scope.organizationId,
    departmentId: scope.departmentId,
  }
}

export function fetchSummaryApi(scope, config) {
  return get('/api/dashboard/summary', scopeParams(scope), config)
}

export function fetchOutpatientTrendApi(range, scope, config) {
  return get('/api/dashboard/outpatient-trend', { range, ...scopeParams(scope) }, config)
}

export function fetchDepartmentTopApi(scope, config) {
  return get('/api/dashboard/department-top', scopeParams(scope), config)
}

export function fetchBedOccupancyApi(scope, config) {
  return get('/api/dashboard/bed-occupancy', scopeParams(scope), config)
}

export function fetchTodaySurgeriesApi(scope, config) {
  return get('/api/dashboard/surgeries/today', scopeParams(scope), config)
}

export function fetchCriticalAlertsApi(scope, config) {
  return get('/api/dashboard/critical-alerts', scopeParams(scope), config)
}

export function fetchMessagesApi(scope, config) {
  return get('/api/dashboard/messages', scopeParams(scope), config)
}
