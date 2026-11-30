/**
 * Mock 请求分发：与真实 API 路径/方法一一对应，只在 VITE_USE_MOCK=true 时使用。
 * 模拟网络延迟与 401 校验，生产构建中该模块不会被加载。
 */
import { createMockDb } from './data'
import { createBusinessService } from './business'

const business = createBusinessService({ storage: window.localStorage })
const db = createMockDb()
const MOCK_TOKEN = 'mock-token-orange-his'

function delay(result, ms = 200 + Math.random() * 400) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(result), ms)
  })
}

function unauthorized() {
  const error = new Error('Unauthorized')
  error.response = { status: 401, data: { message: '登录状态已失效' } }
  return Promise.reject(error)
}

function requireAuth(config) {
  const token = config?.headers?.Authorization
  return token === `Bearer ${MOCK_TOKEN}`
}

function localDay(value) {
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function businessScope(params = {}) {
  const data = business.snapshot()
  const departments = { 'dept-internal': ['内科'], 'dept-surgery': ['外科', '普外科'] }[params.departmentId]
  const scoped = (resource) => (data[resource] || []).filter((row) => (!params.organizationId || row.organizationId === params.organizationId) && (!departments || row.department === undefined || departments.includes(row.department)))
  return { data, scoped }
}

function dashboardSummary(params) {
  const { scoped } = businessScope(params)
  const today = localDay(new Date())
  const beds = scoped('beds')
  const used = beds.filter((bed) => bed.status === '使用中').length
  const items = [
    { key: 'outpatientCount', label: '今日门诊人数', value: scoped('registrations').filter((row) => localDay(row.createdAt) === today).length, unit: '人', comparison: null },
    { key: 'inpatientCount', label: '当前住院人数', value: scoped('admissions').filter((row) => row.status === '在院').length, unit: '人', comparison: null },
    { key: 'bedOccupancyRate', label: '床位使用率', value: beds.length ? Number(((used / beds.length) * 100).toFixed(1)) : 0, unit: '%', comparison: null },
    { key: 'surgeryCount', label: '今日手术台次', value: scoped('surgeries').filter((row) => row.date === today).length, unit: '台', comparison: null },
    { key: 'labCount', label: '今日检验申请', value: scoped('labOrders').filter((row) => localDay(row.createdAt) === today).length, unit: '人', comparison: null },
    { key: 'todayRevenue', label: '今日收入（元）', value: scoped('charges').filter((row) => row.status === '已收费' && localDay(row.updatedAt) === today).reduce((sum, row) => sum + Number(row.amount || 0), 0), unit: '元', comparison: null },
  ]
  return { businessDate: today, updatedAt: new Date().toISOString(), items }
}

function dashboardTrend(range, params) {
  const count = parseInt(range) || 7
  const days = Array.from({ length: count }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - count + index + 1)
    return localDay(date)
  })
  const registrations = businessScope(params).scoped('registrations')
  return { range, unit: 'person', updatedAt: new Date().toISOString(), points: days.map((date) => ({ date, value: registrations.filter((row) => localDay(row.createdAt) === date).length })) }
}

function dashboardDepartmentTop(params) {
  const registrations = businessScope(params).scoped('registrations')
  const counts = registrations.reduce((map, row) => map.set(row.department, (map.get(row.department) || 0) + 1), new Map())
  const items = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([departmentName, count], index) => ({ rank: index + 1, departmentName, count }))
  return { updatedAt: new Date().toISOString(), items }
}

function dashboardBedOccupancy(params) {
  const beds = businessScope(params).scoped('beds')
  const groups = [['used', '已使用', '使用中'], ['idle', '空闲中', '空闲'], ['maintenance', '维修中', '维护中']]
  return { updatedAt: new Date().toISOString(), total: beds.length, items: groups.map(([status, label, value]) => ({ status, label, count: beds.filter((bed) => bed.status === value).length })) }
}

function dashboardSurgeries(params) {
  const today = localDay(new Date())
  const statusMap = { 进行中: 'IN_PROGRESS', 已排程: 'SCHEDULED', 待排程: 'SCHEDULED', 已完成: 'COMPLETED', 已取消: 'CANCELLED' }
  const items = businessScope(params).scoped('surgeries').filter((row) => row.date === today)
    .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')))
    .map((row) => ({ id: row.id, name: row.procedure, patientName: row.patientName, department: row.department, timeRange: `${row.time || '待定'}（${row.duration || 0}分钟）`, status: statusMap[row.status] || row.status }))
  return { businessDate: today, updatedAt: new Date().toISOString(), items }
}

function dashboardMessages() {
  const items = business.snapshot().auditLogs.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 5)
    .map((row, index) => ({ id: row.id, type: 'log', title: `${row.module}${row.action}`, summary: row.detail, time: new Date(row.updatedAt).toLocaleTimeString('zh-CN', { hour12: false }), read: index > 1 }))
  return { updatedAt: new Date().toISOString(), items }
}

export async function mockHandle(config) {
  const key = `${(config.method || 'get').toUpperCase()} ${config.url}`

  if (config.url.startsWith('/api/business/')) {
    if (!requireAuth(config)) return unauthorized()
    await delay(null, 180)
    return business.handle(config, db.user)
  }
  if (key === 'GET /api/patients/search') {
    if (!requireAuth(config)) return unauthorized()
    const keyword = String(config.params?.keyword || '').trim()
    if (keyword.length < 2) return delay({ items: [] }, 100)
    await delay(null, 160)
    return business.handle({ method: 'GET', url: '/api/business/patients', params: { ...config.params, keyword, pageSize: 12 } }, db.user)
  }

  switch (key) {
    case 'POST /api/auth/login': {
      const { username, password } = config.data || {}
      if (username === 'admin' && password === '123456') {
        return delay({ token: MOCK_TOKEN, user: db.user })
      }
      const error = new Error('Bad Request')
      error.response = { status: 400, data: { message: '用户名或密码错误' } }
      await delay(null, 300)
      throw error
    }

    case 'GET /api/auth/me':
      if (!requireAuth(config)) return unauthorized()
      return delay(db.user)

    case 'POST /api/auth/logout':
      return delay({ success: true }, 100)

    case 'GET /api/dashboard/summary':
      if (!requireAuth(config)) return unauthorized()
      return delay(dashboardSummary(config.params))

    case 'GET /api/dashboard/outpatient-trend': {
      if (!requireAuth(config)) return unauthorized()
      const range = config.params?.range || '7d'
      return delay(dashboardTrend(range, config.params))
    }

    case 'GET /api/dashboard/department-top':
      if (!requireAuth(config)) return unauthorized()
      return delay(dashboardDepartmentTop(config.params))

    case 'GET /api/dashboard/bed-occupancy':
      if (!requireAuth(config)) return unauthorized()
      return delay(dashboardBedOccupancy(config.params))

    case 'GET /api/dashboard/surgeries/today':
      if (!requireAuth(config)) return unauthorized()
      return delay(dashboardSurgeries(config.params))

    case 'GET /api/dashboard/critical-alerts':
      if (!requireAuth(config)) return unauthorized()
      return delay({ updatedAt: new Date().toISOString(), items: [] })

    case 'GET /api/dashboard/messages':
      if (!requireAuth(config)) return unauthorized()
      return delay(dashboardMessages())

    case 'GET /api/notifications/unread-count':
      if (!requireAuth(config)) return unauthorized()
      return delay({ count: dashboardMessages().items.filter((item) => !item.read).length })

    case 'GET /api/organizations/accessible':
      if (!requireAuth(config)) return unauthorized()
      return delay({ items: db.organizations })

    case 'GET /api/departments/accessible':
      if (!requireAuth(config)) return unauthorized()
      return delay({ items: db.departments })

    default: {
      const error = new Error('Not Found')
      error.response = { status: 404, data: { message: `Mock 未实现接口：${key}` } }
      await delay(null, 100)
      throw error
    }
  }
}
