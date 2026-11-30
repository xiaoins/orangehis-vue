import {
  Grid,
  User,
  OfficeBuilding,
  CreditCard,
  FirstAidKit,
  Files,
  Service,
  EditPen,
  Box,
  Picture,
  DataAnalysis,
  Plus,
  Guide,
  Tickets,
  Postcard,
  Coin,
  Connection,
  Van,
  Setting,
  Search,
  Notebook,
  Document,
} from '@element-plus/icons-vue'

import { PERMISSIONS } from './permissions'

/**
 * 菜单配置：唯一标识、标题、图标、路由名、权限、排序、开发状态。
 * status: 'ready' 已接入 | 'planned' 规划中（禁用展示，不指向空白页）
 */
export const MENU_GROUPS = [
  {
    id: 'workspace',
    items: [
      {
        id: 'dashboard',
        title: '工作台',
        icon: Grid,
        routeName: 'dashboard',
        permission: PERMISSIONS.DASHBOARD_VIEW,
        status: 'ready',
      },
    ],
  },
  {
    id: 'medical-business',
    title: '医疗业务中心',
    items: [
      { id: 'outpatient', title: '门诊系统', icon: User, routeName: 'outpatient', permission: PERMISSIONS.OUTPATIENT_VIEW, status: 'ready' },
      { id: 'inpatient', title: '住院系统', icon: OfficeBuilding, routeName: 'inpatient', permission: PERMISSIONS.INPATIENT_VIEW, status: 'ready' },
      { id: 'medical-insurance', title: '医保系统', icon: CreditCard, routeName: 'medical-insurance', permission: PERMISSIONS.INSURANCE_VIEW, status: 'ready' },
      { id: 'anesthesia', title: '手麻管理系统', icon: FirstAidKit, routeName: 'anesthesia', permission: PERMISSIONS.ANESTHESIA_VIEW, status: 'ready' },
      { id: 'medical-records', title: '病案管理系统', icon: Files, routeName: 'medical-records', permission: PERMISSIONS.MEDICAL_RECORDS_VIEW, status: 'ready' },
    ],
  },
  {
    id: 'staff-station',
    title: '医护工作站',
    items: [
      { id: 'outpatient-doctor', title: '门诊医生系统', icon: Service, routeName: 'outpatient-doctor', permission: PERMISSIONS.OUTPATIENT_DOCTOR_VIEW, status: 'ready' },
      { id: 'outpatient-nurse', title: '门诊护士系统', icon: EditPen, routeName: 'outpatient-nurse', permission: PERMISSIONS.OUTPATIENT_NURSE_VIEW, status: 'ready' },
      { id: 'inpatient-doctor', title: '住院医生系统', icon: FirstAidKit, routeName: 'inpatient-doctor', permission: PERMISSIONS.INPATIENT_DOCTOR_VIEW, status: 'ready' },
      { id: 'inpatient-nurse', title: '住院护士系统', icon: Notebook, routeName: 'inpatient-nurse', permission: PERMISSIONS.INPATIENT_NURSE_VIEW, status: 'ready' },
    ],
  },
  {
    id: 'medical-tech',
    title: '医技中心',
    items: [
      { id: 'pharmacy', title: '药房系统', icon: Box, routeName: 'pharmacy', permission: PERMISSIONS.PHARMACY_VIEW, status: 'ready' },
      { id: 'ris-pacs', title: 'RIS/PACS影像管理系统', icon: Picture, routeName: 'ris-pacs', permission: PERMISSIONS.RIS_PACS_VIEW, status: 'ready' },
      { id: 'lis', title: '实验室管理系统', icon: DataAnalysis, routeName: 'lis', permission: PERMISSIONS.LIS_VIEW, status: 'ready' },
      { id: 'blood-transfusion', title: '临床输血管理系统', icon: Plus, routeName: 'blood-transfusion', permission: PERMISSIONS.BLOOD_VIEW, status: 'ready' },
      { id: 'clinical-pathway', title: '临床路径系统', icon: Guide, routeName: 'clinical-pathway', permission: PERMISSIONS.PATHWAY_VIEW, status: 'ready' },
    ],
  },
  {
    id: 'finance-operation',
    title: '财务与运营',
    items: [
      { id: 'e-invoice', title: '电子票据系统', icon: Tickets, routeName: 'e-invoice', permission: PERMISSIONS.E_INVOICE_VIEW, status: 'ready' },
      { id: 'health-card', title: '健康卡管理系统', icon: Postcard, routeName: 'health-card', permission: PERMISSIONS.HEALTH_CARD_VIEW, status: 'ready' },
      { id: 'payment-api', title: '支付接口管理系统', icon: Coin, routeName: 'payment-api', permission: PERMISSIONS.PAYMENT_VIEW, status: 'ready' },
      { id: 'data-statistics', title: '数据统计分析', icon: DataAnalysis, routeName: 'data-statistics', permission: PERMISSIONS.STATISTICS_VIEW, status: 'ready' },
    ],
  },
  {
    id: 'system-platform',
    title: '系统平台',
    items: [
      { id: 'api-integration', title: '综合接口管理', icon: Connection, routeName: 'api-integration', permission: PERMISSIONS.API_INTEGRATION_VIEW, status: 'ready' },
      { id: 'logistics', title: '后勤管理系统', icon: Van, routeName: 'logistics', permission: PERMISSIONS.LOGISTICS_VIEW, status: 'ready' },
      { id: 'warehouse', title: '库房系统', icon: Box, routeName: 'warehouse', permission: PERMISSIONS.WAREHOUSE_VIEW, status: 'ready' },
      { id: 'system-manage', title: '系统管理', icon: Setting, routeName: 'system-manage', permission: PERMISSIONS.SYSTEM_MANAGE, status: 'ready' },
    ],
  },
]

/** 快捷入口：与侧边栏共用同一套权限定义，to 为目标路由（含页签参数） */
export const QUICK_ACTIONS = [
  { id: 'patient-search', title: '患者查询', icon: Search, color: '#ff8618', bg: '#fff3e6', permission: PERMISSIONS.PATIENT_READ, status: 'ready', to: { name: 'outpatient', query: { tab: 'patients' } } },
  { id: 'registration', title: '门诊挂号', icon: Tickets, color: '#16a779', bg: '#e8f8f2', permission: PERMISSIONS.REGISTRATION_MANAGE, status: 'ready', to: { name: 'outpatient', query: { tab: 'registration', action: 'create' } } },
  { id: 'charge', title: '门诊收费', icon: Coin, color: '#e9a23b', bg: '#fdf3e3', permission: PERMISSIONS.CHARGE_MANAGE, status: 'ready', to: { name: 'outpatient', query: { tab: 'charge' } } },
  { id: 'inpatient-register', title: '住院登记', icon: OfficeBuilding, color: '#3b82f6', bg: '#eaf2ff', permission: PERMISSIONS.INPATIENT_MANAGE, status: 'ready', to: { name: 'inpatient', query: { tab: 'register', action: 'create' } } },
  { id: 'order-manage', title: '医嘱管理', icon: Document, color: '#16a779', bg: '#e8f8f2', permission: PERMISSIONS.ORDER_MANAGE, status: 'ready', to: { name: 'inpatient-doctor', query: { tab: 'orders' } } },
  { id: 'record-write', title: '病历书写', icon: EditPen, color: '#3b82f6', bg: '#eaf2ff', permission: PERMISSIONS.MEDICAL_RECORD_WRITE, status: 'ready', to: { name: 'outpatient-doctor', query: { tab: 'record' } } },
  { id: 'lab-apply', title: '检验申请', icon: DataAnalysis, color: '#e9a23b', bg: '#fdf3e3', permission: PERMISSIONS.LAB_APPLY, status: 'ready', to: { name: 'outpatient-doctor', query: { tab: 'lab' } } },
  { id: 'pacs-apply', title: '影像申请', icon: Picture, color: '#8b5cf6', bg: '#f3ecff', permission: PERMISSIONS.PACS_APPLY, status: 'ready', to: { name: 'outpatient-doctor', query: { tab: 'pacs' } } },
  { id: 'prescription', title: '药品处方', icon: FirstAidKit, color: '#e5484d', bg: '#fdecec', permission: PERMISSIONS.PRESCRIPTION_WRITE, status: 'ready', to: { name: 'outpatient-doctor', query: { tab: 'prescription' } } },
  { id: 'nursing-record', title: '护理记录', icon: Notebook, color: '#16a779', bg: '#e8f8f2', permission: PERMISSIONS.NURSING_RECORD, status: 'ready', to: { name: 'inpatient-nurse', query: { tab: 'records' } } },
  { id: 'bed-manage', title: '床位管理', icon: OfficeBuilding, color: '#3b82f6', bg: '#eaf2ff', permission: PERMISSIONS.BED_MANAGE, status: 'ready', to: { name: 'inpatient', query: { tab: 'beds' } } },
  { id: 'more-apps', title: '更多应用', icon: Grid, color: '#6b7280', bg: '#f2f3f5', status: 'ready', to: { name: 'applications' } },
]

/** 按权限过滤菜单（前端展示层过滤，不代表安全边界） */
export function filterMenusByPermission(hasPermission) {
  return MENU_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || hasPermission(item.permission)),
  })).filter((group) => group.items.length > 0)
}

export function filterQuickActionsByPermission(hasPermission) {
  return QUICK_ACTIONS.filter((item) => !item.permission || hasPermission(item.permission))
}
