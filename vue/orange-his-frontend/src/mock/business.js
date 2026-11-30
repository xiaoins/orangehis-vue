import { businessResources, canUseResource } from '@/business'
import { ALL_PERMISSION_CODES } from '@/constants/permissions'
import { createClinicalSeeds } from './seeds/clinical'
import { createStationSeeds } from './seeds/stations'
import { createTechnicalSeeds } from './seeds/technical'
import { createOperationsSeeds } from './seeds/operations'
import { applyBusinessEffects, enrichRecord } from './workflows'

export const BUSINESS_STORAGE_KEY = 'orange_his_demo_business_v1'
const copy = (value) => JSON.parse(JSON.stringify(value))
export function businessError(message, status = 400) {
  const error = new Error(message)
  error.response = { status, data: { message } }
  throw error
}

export function createBusinessDb() {
  const db = { ...createClinicalSeeds(), ...createStationSeeds(), ...createTechnicalSeeds(), ...createOperationsSeeds() }
  for (const [resource, records] of Object.entries(db)) {
    db[resource] = records.map((record) => ({
      ...record, organizationId: record.organizationId || 'org-main', version: 1,
      createdAt: record.createdAt || new Date().toISOString(), updatedAt: record.createdAt || new Date().toISOString(),
      history: [{ time: record.createdAt || new Date().toISOString(), action: '初始化演示记录', operator: '演示系统' }],
    }))
  }
  for (const records of Object.values(db)) for (const record of records) {
    if (record.patientId) record.patientName = db.patients.find((item) => item.id === record.patientId)?.name || record.patientName
  }
  return db
}

function validate(fields, payload, db, organizationId) {
  const result = {}
  const references = { drugId: 'drugs', supplyId: 'supplies', pathwayId: 'pathways' }
  for (const field of fields) {
    const raw = payload[field.key] ?? field.default
    const value = typeof raw === 'string' ? raw.trim() : raw
    if (field.required && (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length))) businessError(`请填写${field.label}`)
    if (value === undefined || value === null || value === '') { result[field.key] = value ?? ''; continue }
    if (field.type === 'number') {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < (field.min ?? 0) || value > (field.max ?? 999999999)) businessError(`${field.label}超出有效范围`)
      if (Number.isInteger(field.precision) && Number(value.toFixed(field.precision)) !== value) businessError(`${field.label}最多保留${field.precision}位小数`)
    } else if (field.type === 'permissions') {
      if (!Array.isArray(value) || value.some((item) => !ALL_PERMISSION_CODES.includes(item))) businessError('权限格式无效')
    } else {
      const isText = !field.type || ['text', 'textarea'].includes(field.type)
      const limit = isText ? field.max ?? (field.type === 'textarea' ? 1000 : 100) : 100
      if (typeof value !== 'string' || value.length > limit || (isText && value.length < (field.min ?? 0))) businessError(`${field.label}格式不正确或长度无效`)
      if (field.type === 'select') {
        const target = references[field.key]
        const valid = target ? db[target].some((item) => item.id === value && item.organizationId === organizationId) : field.options.includes(value)
        if (!valid) businessError(`请选择有效的${field.label}`)
      }
      if (field.type === 'patient' && !db.patients.some((item) => item.id === value && item.status !== '停用' && item.organizationId === organizationId)) businessError('患者不存在、已停用或不在当前院区')
      if (field.type === 'date') {
        const date = new Date(`${value}T00:00:00Z`)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) businessError(`${field.label}格式不正确`)
      }
    }
    result[field.key] = Array.isArray(value) ? [...value] : value
  }
  return result
}

export function createBusinessService({ storage = null } = {}) {
  let memory = createBusinessDb()
  function current() {
    const stored = storage?.getItem(BUSINESS_STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Object.keys(businessResources).every((key) => Array.isArray(parsed[key]))) return parsed
      } catch { /* 损坏的演示缓存不应阻止应用启动。 */ }
    }
    return copy(memory)
  }
  function save(db) {
    if (storage) {
      try { storage.setItem(BUSINESS_STORAGE_KEY, JSON.stringify(db)) }
      catch { businessError('演示数据保存失败，请检查浏览器存储空间', 507) }
    }
    memory = db
  }
  function event(record, action, operator) {
    const now = new Date().toISOString()
    record.updatedAt = now
    record.version = (record.version || 0) + 1
    record.history = [...(record.history || []), { time: now, action, operator }]
  }
  function insert(db, resource, values, operator = '演示系统') {
    const schema = businessResources[resource]
    const now = new Date().toISOString()
    const record = { ...values, id: `${schema.prefix || resource.toUpperCase()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, status: values.status || schema.initialStatus, organizationId: values.organizationId || 'org-main', createdAt: now, updatedAt: now, version: 1, history: [{ time: now, action: '创建记录', operator }] }
    enrichRecord(db, resource, record, businessError)
    db[resource].unshift(record)
    return record
  }
  function filtered(db, resource, params) {
    let records = db[resource]
    if (params.organizationId) records = records.filter((item) => item.organizationId === params.organizationId)
    if (params.patientId) records = records.filter((item) => item.patientId === params.patientId)
    if (params.department) records = records.filter((item) => item.department === params.department)
    const departments = { 'dept-internal': ['内科'], 'dept-surgery': ['外科', '普外科'] }[params.departmentId]
    if (departments && businessResources[resource].fields.some((field) => field.key === 'department')) records = records.filter((item) => departments.includes(item.department))
    if (params.status) records = records.filter((item) => item.status === params.status)
    const key = String(params.keyword || '').trim().slice(0, 100).toLowerCase()
    if (key) records = records.filter((item) => businessResources[resource].columns.some((column) => String(item[column] ?? '').toLowerCase().includes(key)))
    return records
  }
  function overview(db, params, permissions) {
    if (!permissions.includes('statistics:view')) businessError('没有统计查看权限', 403)
    const range = ['7d', '30d', '90d'].includes(params.range) ? params.range : '7d'
    const count = parseInt(range)
    const days = Array.from({ length: count }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - count + i + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
    const charges = filtered(db, 'charges', params).filter((item) => item.status === '已收费')
    const registrations = filtered(db, 'registrations', params)
    const localDay = (value) => { const d = new Date(value); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
    const points = days.map((date) => ({ date, visits: registrations.filter((r) => localDay(r.createdAt) === date).length, revenue: charges.filter((r) => localDay(r.updatedAt) === date).reduce((sum, r) => sum + Number(r.amount || 0), 0) }))
    const departments = [...new Set(registrations.map((r) => r.department))].filter(Boolean).map((name) => ({ name, value: registrations.filter((r) => r.department === name).length }))
    return { range, points, departments, visits: points.reduce((sum, p) => sum + p.visits, 0), revenue: points.reduce((sum, p) => sum + p.revenue, 0), inpatients: filtered(db, 'admissions', params).filter((r) => r.status === '在院').length, beds: filtered(db, 'beds', params), updatedAt: new Date().toISOString() }
  }
  function handle(config, user) {
    const match = config.url.match(/^\/api\/business\/([\w-]+)(?:\/([^/]+))?(?:\/(update|actions)(?:\/([\w-]+))?)?$/)
    if (!match) businessError('业务接口不存在', 404)
    const [, resource, rawId, operation, actionId] = match
    const id = rawId ? decodeURIComponent(rawId) : ''
    const params = config.params || {}
    const payload = config.data || {}
    const method = (config.method || 'GET').toUpperCase()
    const db = current()
    if (resource === 'overview' && method === 'GET') return copy(overview(db, params, user.permissions))
    const schema = businessResources[resource]
    if (!schema || !db[resource]) businessError('业务资源不存在', 404)
    const permissionOperation = method === 'GET' ? 'read' : actionId || 'write'
    if (!canUseResource(user.permissions, resource, permissionOperation)) businessError('没有执行该业务操作的权限', 403)
    if (method === 'GET') {
      if (id) { const record = db[resource].find((item) => item.id === id); if (!record) businessError('记录不存在', 404); return copy(record) }
      const scoped = filtered(db, resource, { ...params, status: '', keyword: '' })
      const records = filtered(db, resource, params)
      const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 10))
      const page = Math.max(1, Number(params.page) || 1)
      const counts = Object.fromEntries(schema.statuses.map((status) => [status, scoped.filter((item) => item.status === status).length]))
      return copy({ items: records.slice((page - 1) * pageSize, page * pageSize), total: records.length, page, pageSize, counts, scopeTotal: scoped.length, updatedAt: new Date().toISOString() })
    }
    if (method !== 'POST') businessError('不支持的请求方法', 405)
    let record
    const context = { insert: (key, data) => insert(db, key, data, user.name), event: (row, text) => event(row, text, user.name), fail: businessError }
    if (!id) {
      if (!schema.createLabel) businessError('此业务不支持手工创建', 409)
      const organizationId = payload.organizationId || 'org-main'
      const values = validate(schema.fields, payload, db, organizationId)
      record = insert(db, resource, { ...values, organizationId }, user.name)
      applyBusinessEffects(db, resource, 'create', record, payload, context)
    } else {
      record = db[resource].find((item) => item.id === id)
      if (!record) businessError('记录不存在', 404)
      if (payload.version !== record.version) businessError('记录已更新，请刷新后重试', 409)
      if (operation === 'update') {
        if (!schema.editable || record.status !== schema.initialStatus) businessError('当前状态不允许编辑', 409)
        if (['admissions', 'beds', 'charges', 'prescriptions', 'stockMovements'].includes(resource)) businessError('业务单据不能直接修改，请通过业务操作处理', 409)
        Object.assign(record, validate(schema.fields, payload, db, record.organizationId))
        enrichRecord(db, resource, record, businessError)
        event(record, '编辑记录', user.name)
      } else if (operation === 'actions') {
        const action = schema.actions.find((item) => item.id === actionId)
        if (!action || !action.from.includes(record.status)) businessError('当前业务状态不允许此操作', 409)
        const values = validate(action.fields || [], payload, db, record.organizationId)
        Object.assign(record, values)
        applyBusinessEffects(db, resource, actionId, record, values, context)
        record.status = action.to
        event(record, action.label, user.name)
      } else businessError('业务操作不存在', 404)
    }
    if (resource !== 'auditLogs' && db.auditLogs) insert(db, 'auditLogs', { operator: user.name, username: user.username, module: schema.title, action: id ? (actionId || '编辑记录') : '新增记录', targetId: record.id, detail: `${schema.title} / ${record.id}`, result: '成功', status: businessResources.auditLogs.initialStatus, organizationId: record.organizationId })
    save(db)
    return copy(record)
  }
  return { handle, snapshot: () => copy(current()) }
}
