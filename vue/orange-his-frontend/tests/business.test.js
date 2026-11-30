import { beforeEach, describe, expect, it } from 'vitest'
import { businessModules, businessResources } from '@/business'
import { MENU_GROUPS } from '@/constants/dashboard'
import { ALL_PERMISSION_CODES } from '@/constants/permissions'
import { BUSINESS_STORAGE_KEY, createBusinessDb, createBusinessService } from '@/mock/business'

const admin = { name: '测试管理员', username: 'admin', permissions: ALL_PERMISSION_CODES }
const clone = (value) => JSON.parse(JSON.stringify(value))
const localDate = (value = new Date()) => {
  const date = new Date(value)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
let service
beforeEach(() => { service = createBusinessService() })
const request = (resource, method = 'GET', data, params = {}, user = admin) =>
  service.handle({ method, url: `/api/business/${resource}`, params, data }, user)
const get = (resource, id) => request(`${resource}/${id}`)
const action = (resource, row, actionId, values = {}) =>
  request(`${resource}/${row.id}/actions/${actionId}`, 'POST', { version: row.version, ...values })
function sample(resource, overrides = {}) {
  const db = service.snapshot()
  const seed = db[resource][0] || {}
  const values = Object.fromEntries(businessResources[resource].fields.map((field) => {
    let value = seed[field.key] ?? field.default
    if (field.type === 'patient') value = db.patients.find((row) => row.status === '正常').id
    else if (field.type === 'date') value = localDate()
    else if (field.type === 'select' && !field.options.includes(value)) value = field.options[0]
    else if (value === undefined) value = field.type === 'number' ? (field.min ?? 0) : field.required ? '测试录入' : ''
    return [field.key, clone(value)]
  }))
  return { ...values, ...overrides }
}
const create = (resource, overrides = {}) => request(resource, 'POST', sample(resource, overrides))
function rejectedWithoutChanges(run, status, message) {
  const before = service.snapshot()
  let error
  try { run() } catch (caught) { error = caught }
  expect(error, `预期拒绝请求，HTTP ${status}`).toBeInstanceOf(Error)
  expect(error.response.status).toBe(status)
  if (message) expect(error.message).toContain(message)
  expect(service.snapshot(), '失败请求不得改变记录、库存、版本或审计日志').toEqual(before)
}

const tabs = businessModules.flatMap((module) => module.tabs.map((tab) => ({
  label: `${module.id}/${tab.id}`, resource: tab.resource, permission: module.permission,
})))

describe('22 模块注册与读取契约', () => {
  it('22 个业务菜单完整注册且资源无遗漏', () => {
    const menus = MENU_GROUPS.flatMap((group) => group.items).filter((item) => item.id !== 'dashboard')
    expect(menus).toHaveLength(22)
    expect(businessModules).toHaveLength(22)
    expect(new Set(businessModules.map((module) => module.id)).size).toBe(22)
    expect(businessModules.map((module) => module.id).sort()).toEqual(menus.map((menu) => menu.id).sort())
    expect([...new Set(tabs.map((tab) => tab.resource))].sort()).toEqual(Object.keys(businessResources).sort())
    for (const module of businessModules) {
      expect(module.tabs.length).toBeGreaterThan(0)
      expect(module.permission).toBe(menus.find((menu) => menu.id === module.id).permission)
      expect(ALL_PERMISSION_CODES).toContain(module.permission)
    }
  })

  it.each(tabs)('$label 分页、详情及本模块权限可读', ({ resource, permission }) => {
    const rows = service.snapshot()[resource]
    expect(rows.length).toBeGreaterThan(0)
    const result = request(resource, 'GET', undefined, { page: 1, pageSize: 3 })
    expect(result.items).toEqual(rows.slice(0, 3))
    expect(result).toMatchObject({ total: rows.length, scopeTotal: rows.length, page: 1, pageSize: 3 })
    expect(result.counts).toEqual(Object.fromEntries(businessResources[resource].statuses.map((status) => [status, rows.filter((row) => row.status === status).length])))
    expect(get(resource, rows[0].id)).toEqual(rows[0])
    const scopedUser = { ...admin, permissions: [permission] }
    expect(request(resource, 'GET', undefined, { pageSize: 3 }, scopedUser).items).toEqual(result.items)
  })

  it.each(Object.keys(businessResources))('%s 无权限时读写均 403', (resource) => {
    const user = { ...admin, permissions: [] }
    rejectedWithoutChanges(() => request(resource, 'GET', undefined, {}, user), 403)
    rejectedWithoutChanges(() => request(resource, 'POST', {}, {}, user), 403)
  })

  it('查看权限不能创建患者或执行接诊动作', () => {
    const user = { ...admin, permissions: ['outpatient:view'] }
    const row = service.snapshot().registrations.find((item) => item.status === '待候诊')
    rejectedWithoutChanges(() => request('patients', 'POST', sample('patients'), {}, user), 403)
    rejectedWithoutChanges(() => request(`registrations/${row.id}/actions/start`, 'POST', { version: row.version }, {}, user), 403)
    rejectedWithoutChanges(() => request('overview', 'GET', undefined, {}, user), 403)
  })
})

describe('种子引用完整性', () => {
  it('每种资源有唯一编号、有效状态、版本与审计；患者引用姓名一致', () => {
    const db = createBusinessDb()
    expect(Object.keys(db).sort()).toEqual(Object.keys(businessResources).sort())
    for (const [resource, rows] of Object.entries(db)) {
      expect(new Set(rows.map((row) => row.id)).size, resource).toBe(rows.length)
      for (const row of rows) {
        expect(businessResources[resource].statuses, `${resource}/${row.id}`).toContain(row.status)
        expect(row.version).toBe(1)
        expect(row.history).toHaveLength(1)
        if (row.patientId) {
          const patient = db.patients.find((item) => item.id === row.patientId)
          expect(patient, `${resource}/${row.id} 患者不存在`).toBeDefined()
          expect(row.patientName).toBe(patient.name)
        }
      }
    }
  })

  it.each([
    ['registrations', 'scheduleId', 'schedules'], ['charges', 'registrationId', 'registrations'],
    ['admissions', 'bedId', 'beds'], ['beds', 'admissionId', 'admissions'],
    ['settlements', 'admissionId', 'admissions'], ['prescriptions', 'drugId', 'drugs'],
    ['pathwayEnrollments', 'pathwayId', 'pathways'], ['payments', 'channelId', 'channels'],
    ['interfaceLogs', 'integrationId', 'integrations'], ['stockMovements', 'supplyId', 'supplies'],
    ['bloodRequests', 'bloodStockId', 'bloodStock'],
  ])('%s.%s 引用 %s 中的真实记录', (resource, field, target) => {
    const db = service.snapshot()
    const linked = db[resource].filter((row) => row[field])
    expect(linked.length).toBeGreaterThan(0)
    for (const row of linked) expect(db[target].map((item) => item.id), row.id).toContain(row[field])
  })

  it('在院床位双向占用一致，病案来源与患者一致', () => {
    const db = service.snapshot()
    for (const row of db.admissions.filter((item) => item.status === '在院')) {
      expect(db.beds.find((bed) => bed.id === row.bedId)).toMatchObject({ patientId: row.patientId, admissionId: row.id, status: '使用中' })
    }
    for (const row of db.archives) {
      const sources = [...db.registrations, ...db.admissions, ...db.surgeries]
      expect(sources.find((source) => source.id === row.sourceId)).toMatchObject({ patientId: row.patientId })
    }
  })

  it('种子票据与支付订单金额匹配；库存不会重复应用初始化流水', () => {
    const db = service.snapshot()
    for (const invoice of db.invoices) {
      expect(db.payments.find((payment) => payment.orderNo === invoice.orderNo)).toMatchObject({ patientId: invoice.patientId, amount: invoice.amount })
    }
    for (const supply of db.supplies) {
      const balance = db.stockMovements.filter((row) => row.supplyId === supply.id)
        .reduce((sum, row) => sum + (row.type === '入库' ? row.quantity : -row.quantity), 0)
      expect(supply.quantity, supply.id).toBe(balance)
      expect(supply.quantity).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('分页、过滤与统计范围', () => {
  it('分页不重复，超范围返回空页，页大小限制在 1 到 100', () => {
    const rows = service.snapshot().patients
    expect(request('patients', 'GET', undefined, { page: 2, pageSize: 5 }).items).toEqual(rows.slice(5, 10))
    expect(request('patients', 'GET', undefined, { page: 999, pageSize: 5 })).toMatchObject({ items: [], total: rows.length })
    expect(request('patients', 'GET', undefined, { page: -1, pageSize: -1 })).toMatchObject({ page: 1, pageSize: 1, items: rows.slice(0, 1) })
    expect(request('patients', 'GET', undefined, { pageSize: 1000 })).toMatchObject({ pageSize: 100, items: rows })
  })

  it('组合科室、状态、关键词过滤，统计保留科室范围', () => {
    const rows = service.snapshot().registrations
    const scoped = rows.filter((row) => row.department === '内科')
    const target = scoped.find((row) => row.status === '待候诊')
    const result = request('registrations', 'GET', undefined, {
      departmentId: 'dept-internal', status: '待候诊', keyword: ` ${target.id.toLowerCase()} `,
    })
    expect(result.items).toEqual([target])
    expect(result.total).toBe(1)
    expect(result.scopeTotal).toBe(scoped.length)
    expect(result.counts).toEqual(Object.fromEntries(businessResources.registrations.statuses.map((status) => [status, scoped.filter((row) => row.status === status).length])))
    expect(request('registrations', 'GET', undefined, { keyword: '没有这个挂号' }).total).toBe(0)
    expect(request('registrations', 'GET', undefined, { department: '内科', patientId: target.patientId }).items).toEqual(scoped.filter((row) => row.patientId === target.patientId))
  })

  it('组织范围排除其他组织且没有匹配时统计为零', () => {
    const row = create('patients', { organizationId: 'org-test', name: '测*试' })
    expect(request('patients', 'GET', undefined, { organizationId: 'org-test' })).toMatchObject({ items: [row], total: 1, scopeTotal: 1 })
    expect(request('patients', 'GET', undefined, { organizationId: 'org-main', pageSize: 100 }).items.map((item) => item.id)).not.toContain(row.id)
    const empty = request('patients', 'GET', undefined, { organizationId: 'org-missing' })
    expect(empty).toMatchObject({ items: [], total: 0, scopeTotal: 0, counts: { 正常: 0, 停用: 0 } })
  })

  it.each(['7d', '30d', '90d'])('统计 %s 按本地日期、组织范围计算', (range) => {
    const db = service.snapshot()
    const overview = request('overview', 'GET', undefined, { range })
    expect(overview.range).toBe(range)
    expect(overview.points).toHaveLength(parseInt(range))
    const dates = overview.points.map((point) => point.date)
    const first = new Date()
    first.setDate(first.getDate() - parseInt(range) + 1)
    expect(dates[0]).toBe(localDate(first))
    expect(dates.at(-1)).toBe(localDate())
    expect(new Set(dates).size).toBe(parseInt(range))
    const visits = db.registrations.filter((row) => dates.includes(localDate(row.createdAt))).length
    const revenue = db.charges.filter((row) => row.status === '已收费' && dates.includes(localDate(row.updatedAt))).reduce((sum, row) => sum + row.amount, 0)
    expect(overview.visits).toBe(visits)
    expect(overview.revenue).toBeCloseTo(revenue, 2)
    const empty = request('overview', 'GET', undefined, { range, organizationId: 'org-missing' })
    expect(empty).toMatchObject({ visits: 0, revenue: 0, inpatients: 0, beds: [], departments: [] })
  })
})

describe('创建字段白名单与校验', () => {
  it('创建患者只接受业务字段，编号、状态、版本与历史由服务生成', () => {
    const before = service.snapshot()
    const row = create('patients', {
      name: ' 测*试 ', phone: '139****0011', id: 'FORGED', status: '停用',
      version: 999, history: [{ action: '伪造' }], createdAt: '伪造时间', extra: '不得保存',
    })
    expect(row).toMatchObject({ name: '测*试', phone: '139****0011', status: '正常', version: 1 })
    expect(row.id).not.toBe('FORGED')
    expect(row.createdAt).not.toBe('伪造时间')
    expect(row).not.toHaveProperty('extra')
    expect(row.history).toHaveLength(1)
    expect(row.history[0]).toMatchObject({ action: '创建记录', operator: admin.name })
    expect(service.snapshot().patients).toHaveLength(before.patients.length + 1)
    expect(service.snapshot().auditLogs).toHaveLength(before.auditLogs.length + 1)
    expect(get('patients', row.id)).toEqual(row)
  })

  it.each([
    ['姓名空白', 'patients', { name: '   ' }],
    ['联系电话缺失', 'patients', { phone: undefined }],
    ['年龄负数', 'patients', { age: -1 }],
    ['年龄超上限', 'patients', { age: 121 }],
    ['数字字符串', 'patients', { age: '20' }],
    ['非有限数字', 'patients', { age: Infinity }],
    ['NaN', 'patients', { age: NaN }],
    ['无效性别', 'patients', { gender: '无效选项' }],
    ['超长文本', 'patients', { name: '长'.repeat(101) }],
    ['患者不存在', 'registrations', { patientId: 'P-MISSING' }],
    ['日期格式错误', 'registrations', { date: 'not-a-date' }],
    ['非整数处方数量', 'prescriptions', { quantity: 1.5 }],
    ['未知药品', 'prescriptions', { drugId: 'DRUG-MISSING' }],
    ['非整数出库数量', 'stockMovements', { quantity: 1.5 }],
    ['超长备注', 'registrations', { remark: '长'.repeat(1001) }],
  ])('%s 返回 400 且整体回滚', (_label, resource, patch) => {
    rejectedWithoutChanges(() => create(resource, patch), 400)
  })

  it('停用患者不可被新挂号引用', () => {
    const patient = service.snapshot().patients.find((row) => row.status === '停用')
    expect(patient).toBeDefined()
    rejectedWithoutChanges(() => create('registrations', { patientId: patient.id }), 400)
  })

  it('数值边界 0 和 120 均为有效年龄', () => {
    expect(create('patients', { age: 0 }).age).toBe(0)
    expect(create('patients', { age: 120 }).age).toBe(120)
  })

  it.each(['payments', 'reports', 'auditLogs'])('%s 不允许手工创建', (resource) => {
    rejectedWithoutChanges(() => create(resource), 409)
  })
})

describe('版本控制与动作边界', () => {
  it.each([undefined, 0, 2, '1'])('update 和 action 拒绝不匹配 version=%s', (version) => {
    const patient = create('patients')
    rejectedWithoutChanges(() => request(`patients/${patient.id}/update`, 'POST', sample('patients', { version })), 409)
    rejectedWithoutChanges(() => action('patients', patient, 'disable', { version, reason: '测试停用' }), 409)
  })

  it('update 正确版本更新字段、增加一次历史，旧版本不能覆盖', () => {
    const patient = create('patients')
    const payload = sample('patients', { name: '更*新', age: 31, version: patient.version, id: 'FORGED', status: '停用' })
    const updated = request(`patients/${patient.id}/update`, 'POST', payload)
    expect(updated).toMatchObject({ id: patient.id, name: '更*新', age: 31, status: '正常', version: patient.version + 1 })
    expect(updated.history).toHaveLength(patient.history.length + 1)
    expect(updated.history.at(-1)).toMatchObject({ action: '编辑记录', operator: admin.name })
    expect(get('patients', patient.id)).toEqual(updated)
    rejectedWithoutChanges(() => request(`patients/${patient.id}/update`, 'POST', payload), 409)
    const disabled = action('patients', updated, 'disable', { reason: '测试停用' })
    rejectedWithoutChanges(() => request(`patients/${patient.id}/update`, 'POST', { ...payload, version: disabled.version }), 409)
  })

  it('未知动作、非法状态与遗漏动作必填字段均拒绝', () => {
    const patient = create('patients')
    rejectedWithoutChanges(() => action('patients', patient, 'unknown-action'), 409)
    rejectedWithoutChanges(() => action('patients', patient, 'enable'), 409)
    rejectedWithoutChanges(() => action('patients', patient, 'disable'), 400)
    rejectedWithoutChanges(() => action('patients', patient, 'disable', { reason: '   ' }), 400)
    const disabled = action('patients', patient, 'disable', { reason: '测试停用', age: 99 })
    expect(disabled).toMatchObject({ status: '停用', age: patient.age, reason: '测试停用', version: 2 })
    rejectedWithoutChanges(() => action('patients', disabled, 'disable', { reason: '重复提交' }), 409)
  })

  it('未知记录和资源 404，不支持的 HTTP 方法 405', () => {
    rejectedWithoutChanges(() => get('patients', 'MISSING'), 404)
    rejectedWithoutChanges(() => request('no-such-resource'), 404)
    rejectedWithoutChanges(() => request('patients', 'DELETE'), 405)
  })
})

describe('数据隔离与持久化', () => {
  it('修改查询、详情、snapshot 和写入返回值不会改变服务数据', () => {
    const created = create('roles', { name: '隔离测试角色', permissionCodes: ['patient:read'] })
    const before = service.snapshot()
    const list = request('roles')
    const detail = get('roles', created.id)
    const snapshot = service.snapshot()
    for (const row of [created, list.items[0], detail, snapshot.roles[0]]) {
      row.name = '外部篡改'
      row.permissionCodes.push('system:manage')
      row.history[0].action = '外部篡改历史'
    }
    snapshot.patients.length = 0
    expect(service.snapshot()).toEqual(before)
  })

  it('写入后修改调用方的数组不得绕过版本和审计修改内部数据', () => {
    const payload = sample('roles', { name: '输入隔离测试', permissionCodes: ['patient:read'] })
    const created = request('roles', 'POST', payload)
    const before = service.snapshot()
    payload.permissionCodes.push('system:manage')
    expect(get('roles', created.id).permissionCodes).toEqual(['patient:read'])
    expect(service.snapshot()).toEqual(before)
  })

  it('注入 localStorage 接口后，新 service 保留新增、动作与版本', () => {
    const entries = new Map()
    const storage = {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, String(value)),
    }
    service = createBusinessService({ storage })
    const patient = create('patients', { name: '存*档', phone: '139****0088' })
    const disabled = action('patients', patient, 'disable', { reason: '持久化测试' })
    const before = service.snapshot()
    expect(JSON.parse(storage.getItem(BUSINESS_STORAGE_KEY)).patients.find((row) => row.id === patient.id)).toEqual(disabled)
    service = createBusinessService({ storage })
    expect(get('patients', patient.id)).toEqual(disabled)
    expect(service.snapshot()).toEqual(before)
    rejectedWithoutChanges(() => action('patients', patient, 'disable', { reason: '刷新后重放' }), 409)
    expect(JSON.parse(storage.getItem(BUSINESS_STORAGE_KEY))).toEqual(before)
  })
})

function payAndCheck(charge) {
  const before = service.snapshot()
  const paid = action('charges', charge, 'pay')
  expect(paid).toMatchObject({ status: '已收费', version: charge.version + 1, amount: charge.amount })
  const payment = get('payments', paid.paymentId)
  const invoice = get('invoices', paid.invoiceId)
  expect(payment).toMatchObject({ chargeId: charge.id, orderNo: charge.id, patientId: charge.patientId, amount: charge.amount, status: '已支付' })
  expect(invoice).toMatchObject({ chargeId: charge.id, paymentId: payment.id, patientId: charge.patientId, amount: charge.amount, status: '待开具' })
  expect(service.snapshot().payments).toHaveLength(before.payments.length + 1)
  expect(service.snapshot().invoices).toHaveLength(before.invoices.length + 1)
  rejectedWithoutChanges(() => action('charges', paid, 'pay'), 409)
  rejectedWithoutChanges(() => action('charges', charge, 'pay'), 409)
  return paid
}

describe('挂号收费与接诊闭环', () => {
  it('脱敏患者建档→挂号→待收费→支付和票据→开始/完成接诊', () => {
    const patient = create('patients', { name: '测*试', phone: '139****0011' })
    expect(patient).toMatchObject({ name: '测*试', status: '正常' })
    const before = service.snapshot()
    const registration = create('registrations', { patientId: patient.id, fee: 25.5 })
    expect(registration).toMatchObject({ patientName: patient.name, status: '待候诊', version: 1 })
    expect(registration.chargeId).toEqual(expect.any(String))
    const charge = get('charges', registration.chargeId)
    expect(charge).toMatchObject({ sourceId: registration.id, patientId: patient.id, amount: 25.5, status: '待收费' })
    expect(service.snapshot().charges).toHaveLength(before.charges.length + 1)
    rejectedWithoutChanges(() => action('registrations', registration, 'start'), 409, '缴')
    rejectedWithoutChanges(() => action('registrations', registration, 'complete'), 409)
    payAndCheck(charge)
    const started = action('registrations', get('registrations', registration.id), 'start')
    expect(started).toMatchObject({ status: '就诊中', version: registration.version + 1 })
    const completed = action('registrations', started, 'complete')
    expect(completed).toMatchObject({ status: '已完成', version: started.version + 1 })
    expect(completed.history).toHaveLength(registration.history.length + 2)
    expect(get('registrations', registration.id)).toEqual(completed)
    rejectedWithoutChanges(() => action('registrations', completed, 'complete'), 409)
  })
})

describe('处方收费、审核、发药和事务', () => {
  it('DRUG0001 处方支付后审核发药，金额由药品计算且精确扣库一次', () => {
    const drug = get('drugs', 'DRUG0001')
    const quantity = 3
    const prescription = create('prescriptions', { drugId: drug.id, quantity, amount: 0 })
    const amount = Math.round(drug.price * quantity * 100) / 100
    expect(prescription).toMatchObject({ status: '待审核', drugName: drug.name, unit: drug.unit, quantity, amount })
    const charge = get('charges', prescription.chargeId)
    expect(charge).toMatchObject({ sourceId: prescription.id, patientId: prescription.patientId, amount, status: '待收费' })
    payAndCheck(charge)
    const approved = action('prescriptions', get('prescriptions', prescription.id), 'approve')
    expect(approved.status).toBe('待发药')
    expect(get('drugs', drug.id)).toEqual(drug)
    const dispensed = action('prescriptions', approved, 'dispense')
    expect(dispensed).toMatchObject({ status: '已发药', version: approved.version + 1 })
    const inventory = get('drugs', drug.id)
    expect(inventory.stock).toBe(drug.stock - quantity)
    expect(inventory.version).toBe(drug.version + 1)
    expect(inventory.history).toHaveLength(drug.history.length + 1)
    rejectedWithoutChanges(() => action('prescriptions', dispensed, 'dispense'), 409)
    rejectedWithoutChanges(() => action('prescriptions', approved, 'dispense'), 409)
  })

  it('处方未缴费不可发药，不扣减库存', () => {
    const prescription = create('prescriptions', { drugId: 'DRUG0001', quantity: 1 })
    const approved = action('prescriptions', prescription, 'approve')
    rejectedWithoutChanges(() => action('prescriptions', approved, 'dispense'), 409, '缴费')
  })

  it('库存不足时发药整体回滚，保留已付账单及待发药状态', () => {
    const drug = get('drugs', 'DRUG0001')
    const prescription = create('prescriptions', { drugId: drug.id, quantity: drug.stock + 1 })
    const paid = payAndCheck(get('charges', prescription.chargeId))
    const approved = action('prescriptions', get('prescriptions', prescription.id), 'approve')
    rejectedWithoutChanges(() => action('prescriptions', approved, 'dispense'), 409, '库存不足')
    expect(get('drugs', drug.id)).toEqual(drug)
    expect(get('prescriptions', prescription.id)).toEqual(approved)
    expect(get('charges', paid.id)).toEqual(paid)
  })
})

describe('物资出入库边界', () => {
  it('出库超过结存拒绝且不留下流水、审计或库存修改', () => {
    const supply = get('supplies', 'SUP0001')
    rejectedWithoutChanges(() => create('stockMovements', { type: '出库', supplyId: supply.id, quantity: supply.quantity + 1 }), 409, '库存不足')
  })

  it('恰好出完库存为零，再出一件拒绝；流水状态标记已出库', () => {
    const supply = get('supplies', 'SUP0001')
    const row = create('stockMovements', { type: '出库', supplyId: supply.id, quantity: supply.quantity })
    expect(get('supplies', supply.id).quantity).toBe(0)
    rejectedWithoutChanges(() => create('stockMovements', { type: '出库', supplyId: supply.id, quantity: 1 }), 409)
    expect(row).toMatchObject({ type: '出库', status: '已出库', supplyId: supply.id, quantity: supply.quantity })
  })

  it('入库精确增加结存及一次版本', () => {
    const supply = get('supplies', 'SUP0001')
    const row = create('stockMovements', { type: '入库', supplyId: supply.id, quantity: 2 })
    expect(row.status).toBe('已入库')
    expect(get('supplies', supply.id)).toMatchObject({ quantity: supply.quantity + 2, version: supply.version + 1 })
  })
})

describe('人工报告不得自动生成', () => {
  it.each([
    ['exams', 'findings', 'report'],
    ['labOrders', 'result', 'test'],
  ])('%s 必须人工填写 %s 后才能审核发布', (resource, field, actionId) => {
    let row = create(resource, { [field]: '' })
    if (resource === 'exams') {
      row = action(resource, row, 'schedule', { examDate: localDate() })
      row = action(resource, row, 'perform')
    } else row = action(resource, row, 'receive')
    expect(row[field]).toBe('')
    rejectedWithoutChanges(() => action(resource, row, 'approve'), 409)
    rejectedWithoutChanges(() => action(resource, row, actionId), 400)
    rejectedWithoutChanges(() => action(resource, row, actionId, { [field]: '   ' }), 400)
    const text = '人工录入的测试报告占位，不含真实临床结论。'
    const reported = action(resource, row, actionId, { [field]: text })
    expect(reported).toMatchObject({ [field]: text, status: '待审核', version: row.version + 1 })
    const approved = action(resource, reported, 'approve')
    expect(approved).toMatchObject({ [field]: text, status: '已发布' })
    expect(get(resource, row.id)).toEqual(approved)
    rejectedWithoutChanges(() => action(resource, approved, 'approve'), 409)
  })
})

describe('健康卡余额和挂失状态', () => {
  it('挂失禁止充值且余额不变；恢复后充值精确到分，旧版本不得重放', () => {
    const card = create('cards', { cardNo: 'DEMO-TEST-CARD', balance: 10.15 })
    const lost = action('cards', card, 'loss')
    expect(lost).toMatchObject({ status: '已挂失', balance: 10.15 })
    rejectedWithoutChanges(() => action('cards', lost, 'recharge', { amount: 1.1 }), 409)
    const restored = action('cards', lost, 'restore')
    expect(restored.status).toBe('正常')
    rejectedWithoutChanges(() => action('cards', restored, 'recharge', { amount: 0 }), 400)
    const recharged = action('cards', restored, 'recharge', { amount: 1.1 })
    expect(recharged).toMatchObject({ balance: 11.25, version: restored.version + 1, status: '正常' })
    rejectedWithoutChanges(() => action('cards', restored, 'recharge', { amount: 1.1 }), 409)
    expect(get('cards', card.id).balance).toBe(11.25)
  })
})
