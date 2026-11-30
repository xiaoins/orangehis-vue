import { clinicalModules, clinicalResources } from './clinical'
import { stationModules, stationResources } from './stations'
import { technicalModules, technicalResources } from './technical'
import { operationsModules, operationsResources } from './operations'
import { MENU_GROUPS } from '@/constants/dashboard'

const menuItems = MENU_GROUPS.flatMap((group) => group.items)
export const businessModules = [...clinicalModules, ...stationModules, ...technicalModules, ...operationsModules].map((module) => ({ ...module, ...menuItems.find((item) => item.id === module.id) }))
export const businessResources = { ...clinicalResources, ...stationResources, ...technicalResources, ...operationsResources }

const writePermissions = {
  patients: 'registration:manage', registrations: 'registration:manage', charges: 'charge:manage', admissions: 'inpatient:manage', beds: 'bed:manage', settlements: 'charge:manage',
  encounterNotes: 'medical-record:write', progressNotes: 'medical-record:write', prescriptions: 'prescription:write', labOrders: 'lab:apply', exams: 'pacs:apply',
  orders: 'order:manage', vitals: 'nursing:record', nursingRecords: 'nursing:record', handovers: 'nursing:record',
}
const actionPermissions = {
  'registrations:start': 'outpatient-doctor:view', 'registrations:complete': 'outpatient-doctor:view',
  'prescriptions:approve': 'pharmacy:view', 'prescriptions:reject': 'pharmacy:view', 'prescriptions:dispense': 'pharmacy:view',
  'labOrders:receive': 'outpatient-nurse:view', 'labOrders:test': 'lis:view', 'labOrders:approve': 'lis:view',
  'exams:schedule': 'ris-pacs:view', 'exams:perform': 'ris-pacs:view', 'exams:report': 'ris-pacs:view', 'exams:approve': 'ris-pacs:view',
  'orders:execute': 'inpatient-nurse:view', 'orders:complete': 'inpatient-nurse:view',
}

export function canUseResource(permissions, resource, operation = 'read') {
  const modulePermissions = businessModules.filter((module) => module.tabs.some((tab) => tab.resource === resource)).map((module) => module.permission)
  if (operation === 'read') return modulePermissions.some((permission) => permissions.includes(permission)) || (resource === 'patients' && permissions.includes('patient:read'))
  const required = actionPermissions[`${resource}:${operation}`] || writePermissions[resource]
  return required ? permissions.includes(required) : modulePermissions.some((permission) => permissions.includes(permission))
}

export function recordFields(schema) {
  return [
    { key: 'id', label: '单据编号' }, { key: 'patientName', label: '患者' },
    ...schema.fields,
    { key: 'status', label: '状态' }, { key: 'createdAt', label: '创建时间' }, { key: 'updatedAt', label: '更新时间' },
  ]
}

export function statusTone(status) {
  if (/取消|退|停止|停用|作废|挂失|失败|异常|维护/.test(status)) return 'danger'
  if (/已|完成|正常|运行|启用|空闲/.test(status)) return 'success'
  if (/中/.test(status)) return 'primary'
  return 'warning'
}
